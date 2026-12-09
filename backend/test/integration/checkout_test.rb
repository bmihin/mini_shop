require "test_helper"

class CheckoutTest < ActionDispatch::IntegrationTest
  setup do
    @user = create_user
    @product = create_product(price_cents: 2500, quantity: 5)
  end

  test "cart items can be added, merged, edited and removed" do
    headers = auth(@user)
    post "/api/v1/cart/items", params: { cart_item: { product_id: @product.id, quantity: 1 } }, headers: headers, as: :json
    post "/api/v1/cart/items", params: { cart_item: { product_id: @product.id, quantity: 2 } }, headers: headers, as: :json
    assert_equal 3, response.parsed_body["items"].sole["quantity"]
    assert_equal 7500, response.parsed_body["total_cents"]

    item_id = response.parsed_body["items"].sole["id"]
    patch "/api/v1/cart/items/#{item_id}", params: { cart_item: { quantity: 0 } }, headers: headers, as: :json
    assert_response :unprocessable_content
    patch "/api/v1/cart/items/#{item_id}", params: { cart_item: { quantity: 2 } }, headers: headers, as: :json
    assert_equal 5000, response.parsed_body["total_cents"]
    delete "/api/v1/cart/items/#{item_id}", headers: headers
    assert_empty response.parsed_body["items"]
  end

  test "checkout creates order, historical items, stock movements and decrements stock" do
    cart_with(@user, [ @product, 2 ])

    assert_enqueued_with(job: OrderConfirmationJob) do
      post "/api/v1/orders", headers: auth(@user), params: { expected_total_cents: 5000 }, as: :json
    end

    assert_response :created
    order = Order.find(response.parsed_body["id"])
    assert_equal 5000, order.total_cents
    assert order.placed?
    original_name = @product.name
    assert_equal [ [ original_name, 2, 2500 ] ], order.items.map { |i| [ i.product_name, i.quantity, i.unit_price_cents ] }
    assert_equal 3, @product.reload.quantity
    assert_equal [ [ "sale", 2 ] ], order.stock_movements.map { |m| [ m.movement_type, m.quantity ] }
    assert order.cart.checked_out?

    # Later price changes do not rewrite history.
    @product.update!(price_cents: 9999, name: "Renamed")
    item = order.items.reload.sole
    assert_equal 2500, item.unit_price_cents
    assert_equal original_name, item.product_name
  end

  test "the same cart cannot be checked out twice and the next cart starts empty" do
    cart = cart_with(@user, [ @product, 1 ])
    Order.checkout!(cart)

    assert_raises(Order::EmptyCart) { Order.checkout!(cart) }
    assert_equal 4, @product.reload.quantity
    assert_empty @user.active_cart.items
    assert_not_equal cart.id, @user.active_cart.id
  end

  test "checkout of an empty cart fails" do
    post "/api/v1/orders", headers: auth(@user), as: :json
    assert_response :unprocessable_content
    assert_equal 0, Order.count
  end

  test "checkout fails atomically when any item lacks stock" do
    other = create_product(quantity: 1)
    cart_with(@user, [ @product, 2 ], [ other, 2 ])

    post "/api/v1/orders", headers: auth(@user), as: :json

    assert_response :conflict
    assert_equal 0, Order.count
    assert_equal 5, @product.reload.quantity
    assert_equal 1, other.reload.quantity
    assert_equal 0, StockMovement.where(movement_type: :sale).count
    assert @user.active_cart.active?
    assert_no_enqueued_jobs only: OrderConfirmationJob
  end

  test "checkout is rejected when the price changed or the product was deactivated" do
    cart_with(@user, [ @product, 1 ])
    post "/api/v1/orders", headers: auth(@user), params: { expected_total_cents: 1 }, as: :json
    assert_response :conflict

    @product.update!(active: false)
    post "/api/v1/orders", headers: auth(@user), as: :json
    assert_response :conflict
    assert_equal 0, Order.count
  end

  test "inactive products cannot be added to a cart" do
    inactive = create_product(active: false)
    post "/api/v1/cart/items", params: { cart_item: { product_id: inactive.id, quantity: 1 } }, headers: auth(@user), as: :json
    assert_response :unprocessable_content
  end
end

# Real concurrent transactions, so transactional test wrapping is disabled for this class.
class CheckoutConcurrencyTest < ActiveSupport::TestCase
  self.use_transactional_tests = false

  test "concurrent checkouts for the last unit oversell nothing" do
    product = create_product(quantity: 1)
    carts = 4.times.map { cart_with(create_user, [ product, 1 ]) }

    results = carts.map do |cart|
      Thread.new do
        ActiveRecord::Base.connection_pool.with_connection do
          Order.checkout!(cart)
          :ok
        rescue Order::Unavailable
          :sold_out
        end
      end
    end.map(&:value)

    assert_equal 1, results.count(:ok)
    assert_equal 3, results.count(:sold_out)
    assert_equal 0, product.reload.quantity
  ensure
    [ StockMovement, OrderItem, Order, CartItem, Cart, Session, Product, User, Category ].each(&:delete_all)
  end
end

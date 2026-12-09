require "test_helper"

class InventoryTest < ActionDispatch::IntegrationTest
  setup do
    @admin = create_user(role: :admin)
    @product = create_product(quantity: 10)
  end

  def move(type, quantity)
    post "/api/v1/admin/stock_movements", headers: auth(@admin), as: :json,
         params: { stock_movement: { product_id: @product.id, movement_type: type, quantity: quantity } }
  end

  test "receipts and withdrawals change stock and are recorded" do
    move("receipt", 5)
    assert_response :created
    move("withdrawal", 3)
    assert_response :created

    assert_equal 12, @product.reload.quantity
    get "/api/v1/admin/stock_movements", params: { product_id: @product.id }, headers: auth(@admin)
    assert_equal [ [ "withdrawal", 3 ], [ "receipt", 5 ], [ "receipt", 10 ] ],
                 response.parsed_body.map { |m| [ m["movement_type"], m["quantity"] ] }
  end

  test "stock cannot go negative and nothing is recorded for a failed withdrawal" do
    assert_no_difference "StockMovement.count" do
      move("withdrawal", 11)
    end
    assert_response :unprocessable_content
    assert_equal 10, @product.reload.quantity
  end

  test "quantities must be positive and sales cannot be created manually" do
    [ 0, -4 ].each do |qty|
      move("receipt", qty)
      assert_response :unprocessable_content
    end
    move("sale", 1)
    assert_response :unprocessable_content
    assert_equal 10, @product.reload.quantity
  end

  test "product quantity cannot be edited directly" do
    patch "/api/v1/admin/products/#{@product.id}", params: { product: { quantity: 999 } }, headers: auth(@admin), as: :json
    assert_equal 10, @product.reload.quantity
  end

  test "stock always equals the sum of its movements" do
    customer = create_user
    Order.checkout!(cart_with(customer, [ @product, 4 ]))
    move("receipt", 7)
    move("withdrawal", 2)

    sums = @product.stock_movements.group(:movement_type).sum(:quantity)
    assert_equal sums.fetch("receipt", 0) - sums.fetch("withdrawal", 0) - sums.fetch("sale", 0), @product.reload.quantity
  end

  test "database constraints reject negative stock and non-positive prices" do
    assert_raises(ActiveRecord::StatementInvalid) { @product.update_columns(quantity: -1) }
    assert_raises(ActiveRecord::StatementInvalid) { @product.update_columns(price_cents: 0) }
  end

  test "dashboard reports order and inventory statistics" do
    Order.checkout!(cart_with(create_user, [ @product, 2 ]))
    get "/api/v1/admin/dashboard", headers: auth(@admin)

    body = response.parsed_body
    assert_equal 1, body["orders_total"]
    assert_equal 1, body["orders_by_status"]["placed"]
    assert_equal 2000, body["revenue_cents"]
    assert_equal 8, body["inventory_units"]
  end
end

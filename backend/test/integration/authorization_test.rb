require "test_helper"

class AuthorizationTest < ActionDispatch::IntegrationTest
  ADMIN_ENDPOINTS = [
    [ :get, "/api/v1/admin/dashboard" ],
    [ :get, "/api/v1/admin/products" ],
    [ :post, "/api/v1/admin/products" ],
    [ :get, "/api/v1/admin/orders" ],
    [ :get, "/api/v1/admin/stock_movements" ],
    [ :post, "/api/v1/admin/stock_movements" ],
    [ :post, "/api/v1/admin/categories" ]
  ].freeze

  test "admin endpoints require authentication and the admin role" do
    ADMIN_ENDPOINTS.each do |verb, path|
      send(verb, path, as: :json)
      assert_response :unauthorized, "#{verb} #{path} without session"

      send(verb, path, headers: auth(create_user), as: :json)
      assert_response :forbidden, "#{verb} #{path} as customer"
    end
    get "/api/v1/admin/dashboard", headers: auth(create_user(role: :admin))
    assert_response :success
  end

  test "customers cannot see other customers' orders" do
    alice, bob = create_user, create_user
    order = Order.checkout!(cart_with(alice, [ create_product, 1 ]))

    get "/api/v1/orders/#{order.id}", headers: auth(bob)
    assert_response :not_found
    get "/api/v1/orders", headers: auth(bob)
    assert_empty response.parsed_body
    get "/api/v1/orders/#{order.id}", headers: auth(alice)
    assert_response :success
  end

  test "customers cannot touch other customers' cart items" do
    alice, bob = create_user, create_user
    item = cart_with(alice, [ create_product, 2 ]).items.first

    patch "/api/v1/cart/items/#{item.id}", params: { cart_item: { quantity: 9 } }, headers: auth(bob), as: :json
    assert_response :not_found
    delete "/api/v1/cart/items/#{item.id}", headers: auth(bob)
    assert_response :not_found
    assert_equal 2, item.reload.quantity
  end

  test "customers only see active products" do
    hidden = create_product(active: false)
    get "/api/v1/products/#{hidden.id}"
    assert_response :not_found
    get "/api/v1/products"
    assert_not_includes response.parsed_body.pluck("id"), hidden.id
  end

  test "admins manage products and order status; customers cannot escalate" do
    admin, customer = create_user(role: :admin), create_user
    category = Category.create!(name: "Tools")

    post "/api/v1/admin/products", headers: auth(admin), as: :json,
         params: { product: { category_id: category.id, sku: "t-1", name: "Hammer", price_cents: 1500, quantity: 5 } }
    assert_response :created
    product = Product.find_by!(sku: "T-1")
    assert_equal 5, product.quantity
    assert_equal [ "receipt" ], product.stock_movements.map(&:movement_type)

    order = Order.checkout!(cart_with(customer, [ product, 1 ]))
    patch "/api/v1/admin/orders/#{order.id}", params: { order: { status: "shipped" } }, headers: auth(admin), as: :json
    assert_response :success
    assert order.reload.shipped?

    patch "/api/v1/admin/orders/#{order.id}", params: { order: { status: "completed" } }, headers: auth(customer), as: :json
    assert_response :forbidden
    assert order.reload.shipped?
  end
end

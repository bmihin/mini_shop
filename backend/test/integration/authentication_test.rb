require "test_helper"

class AuthenticationTest < ActionDispatch::IntegrationTest
  test "registration creates a customer, ignoring any supplied role" do
    post "/api/v1/users", params: { user: { email_address: "New@Example.com", password: PASSWORD, role: "admin" } }, as: :json

    assert_response :created
    assert_equal "customer", response.parsed_body.dig("user", "role")
    assert_equal "customer", User.find_by!(email_address: "new@example.com").role
    get "/api/v1/session", headers: { "Authorization" => "Bearer #{response.parsed_body['token']}" }
    assert_response :success
  end

  test "registration rejects duplicate emails, bad emails and short passwords" do
    create_user.update!(email_address: "taken@example.com")
    [ [ "TAKEN@example.com", PASSWORD ], [ "nope", PASSWORD ], [ "ok@example.com", "short" ] ].each do |email, password|
      post "/api/v1/users", params: { user: { email_address: email, password: password } }, as: :json
      assert_response :unprocessable_content
    end
  end

  test "login succeeds with valid credentials and fails otherwise with one generic error" do
    user = create_user
    post "/api/v1/session", params: { session: { email_address: user.email_address.upcase, password: PASSWORD } }, as: :json
    assert_response :success
    assert response.parsed_body["token"].present?

    post "/api/v1/session", params: { session: { email_address: user.email_address, password: "wrongpassword" } }, as: :json
    wrong_password = response.parsed_body
    post "/api/v1/session", params: { session: { email_address: "ghost@example.com", password: PASSWORD } }, as: :json
    assert_response :unauthorized
    assert_equal wrong_password, response.parsed_body
  end

  test "logout destroys the session so its token stops working" do
    headers = auth(create_user)
    assert_difference "Session.count", -1 do
      delete "/api/v1/session", headers: headers
    end
    assert_response :no_content
    get "/api/v1/session", headers: headers
    assert_response :unauthorized
  end

  test "tokens expire" do
    headers = auth(create_user)
    travel_to(Session::LIFETIME.from_now + 1.minute) do
      get "/api/v1/session", headers: headers
      assert_response :unauthorized
    end
  end

  test "missing, malformed and forged tokens are rejected" do
    get "/api/v1/session"
    assert_response :unauthorized
    get "/api/v1/session", headers: { "Authorization" => "Bearer forged" }
    assert_response :unauthorized
    get "/api/v1/cart"
    assert_response :unauthorized
  end

  test "login is rate limited per account" do
    user = create_user
    5.times do
      post "/api/v1/session", params: { session: { email_address: user.email_address, password: "wrongpassword" } }, as: :json
      assert_response :unauthorized
    end
    post "/api/v1/session", params: { session: { email_address: user.email_address, password: PASSWORD } }, as: :json
    assert_response :too_many_requests
  end
end

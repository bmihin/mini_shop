require "test_helper"

class HealthTest < ActionDispatch::IntegrationTest
  test "live and ready respond without authentication" do
    get "/health/live"
    assert_response :success
    get "/health/ready"
    assert_response :success
  end
end

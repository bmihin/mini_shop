require "test_helper"

class MetricsTest < ActionDispatch::IntegrationTest
  test "metrics expose request counts by status and latency histograms" do
    get "/api/v1/products"
    get "/api/v1/cart" # 401

    get "/metrics"

    assert_response :success
    assert_match(/^http_requests_total\{controller="Api::V1::ProductsController",action="index",method="GET",status="200"\} \d+/, response.body)
    assert_match(/^http_requests_total\{controller="Api::V1::CartsController",action="show",method="GET",status="401"\} \d+/, response.body)
    assert_includes response.body, "http_request_duration_seconds_bucket"
  end
end

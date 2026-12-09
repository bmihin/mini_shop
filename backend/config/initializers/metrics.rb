# Prometheus metrics for the API: request counts (with status, so errors are visible) and latency.
# Scraped from GET /metrics. Puma runs a single process per container, so an in-memory registry suffices.
require "prometheus/client/formats/text"

module Metrics
  REGISTRY = Prometheus::Client.registry

  REQUESTS = REGISTRY.counter(:http_requests_total, docstring: "HTTP requests handled",
                              labels: %i[controller action method status])
  DURATION = REGISTRY.histogram(:http_request_duration_seconds, docstring: "HTTP request duration in seconds",
                                labels: %i[controller action method],
                                buckets: [ 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5 ])
end

ActiveSupport::Notifications.subscribe("process_action.action_controller") do |event|
  payload = event.payload
  next if payload[:controller] == "MetricsController"

  # Exceptions have no status in the payload; they are rendered as 500s.
  status = payload[:status] || 500
  Metrics::REQUESTS.increment(labels: { controller: payload[:controller], action: payload[:action],
                                        method: payload[:method], status: status.to_s })
  Metrics::DURATION.observe(event.duration / 1000.0,
                            labels: { controller: payload[:controller], action: payload[:action], method: payload[:method] })
end

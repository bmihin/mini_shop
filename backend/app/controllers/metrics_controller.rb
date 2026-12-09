# Exposes Prometheus metrics. Cluster-internal: do not route this path through a public ingress.
class MetricsController < ApplicationController
  allow_unauthenticated_access

  def show
    render plain: Prometheus::Client::Formats::Text.marshal(Metrics::REGISTRY), content_type: Prometheus::Client::Formats::Text::CONTENT_TYPE
  end
end

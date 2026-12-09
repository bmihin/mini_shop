class HealthController < ApplicationController
  allow_unauthenticated_access

  def live
    render json: { status: "ok" }
  end

  def ready
    ActiveRecord::Base.connection_pool.with_connection(&:verify!)
    render json: { status: "ok" }
  rescue ActiveRecord::ActiveRecordError, PG::Error
    render json: { status: "unavailable" }, status: :service_unavailable
  end
end

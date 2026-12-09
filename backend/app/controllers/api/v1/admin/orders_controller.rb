module Api
  module V1
    module Admin
      class OrdersController < BaseController
        def index
          orders = Order.includes(:user).newest_first
          orders = orders.where(status: params[:status]) if params[:status].present?
          render json: paginate(orders, per: 50).map { |o| order_json(o) }
        end

        def show
          render json: order_json(Order.includes(:user, :items).find(params[:id]), items: true)
        end

        def update
          order = Order.find(params[:id])
          order.update(params.expect(order: [ :status ])) ? render(json: order_json(order)) : render_invalid(order)
        end
      end
    end
  end
end

module Api
  module V1
    class OrdersController < ApplicationController
      def index
        render json: paginate(Current.user.orders.newest_first).map { |o| order_json(o) }
      end

      def show
        render json: order_json(Current.user.orders.includes(:items).find(params[:id]), items: true)
      end

      # Checkout: places an order from the current user's active cart.
      def create
        expected = params[:expected_total_cents].presence&.to_i
        order = Order.checkout!(Current.user.active_cart, expected_total_cents: expected)
        render json: order_json(order, items: true), status: :created
      rescue Order::EmptyCart
        render_error :unprocessable_content, "Your cart is empty"
      rescue Order::Unavailable => e
        render_error :conflict, "#{e.message} is no longer available in the requested quantity"
      rescue Order::PriceChanged
        render_error :conflict, "Prices changed, please review your cart"
      end
    end
  end
end

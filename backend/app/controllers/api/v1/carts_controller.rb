module Api
  module V1
    class CartsController < ApplicationController
      def show
        render json: cart_json(Current.user.active_cart)
      end
    end
  end
end

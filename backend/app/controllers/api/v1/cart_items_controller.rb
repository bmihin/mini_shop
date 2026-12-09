module Api
  module V1
    # Customers only ever touch items in their own active cart.
    class CartItemsController < ApplicationController
      # Adding a product already in the cart increases its quantity.
      def create
        attrs = params.expect(cart_item: [ :product_id, :quantity ])
        cart = Current.user.active_cart
        item = cart.items.find_or_initialize_by(product_id: attrs[:product_id])
        item.quantity = item.quantity.to_i + attrs[:quantity].to_i
        save_item(item, cart, status: :created)
      end

      def update
        cart = Current.user.active_cart
        item = cart.items.find(params[:id])
        item.quantity = params.expect(cart_item: [ :quantity ])[:quantity]
        save_item(item, cart)
      end

      def destroy
        cart = Current.user.active_cart
        cart.items.find(params[:id]).destroy!
        render json: cart_json(cart.reload)
      end

      private

      def save_item(item, cart, status: :ok)
        if item.save
          render json: cart_json(cart.reload), status: status
        else
          render_invalid item
        end
      end
    end
  end
end

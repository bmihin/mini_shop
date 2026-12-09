module Api
  module V1
    class ProductsController < ApplicationController
      allow_unauthenticated_access

      def index
        products = Product.active.includes(:category).search(params[:q]).order(:name)
        products = products.where(category_id: params[:category_id]) if params[:category_id].present?
        render json: paginate(products).map { |p| product_json(p) }
      end

      def show
        render json: product_json(Product.active.includes(:category).find(params[:id]))
      end
    end
  end
end

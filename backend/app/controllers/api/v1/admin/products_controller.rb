module Api
  module V1
    module Admin
      class ProductsController < BaseController
        def index
          products = Product.includes(:category).search(params[:q]).order(:name)
          render json: paginate(products, per: 50).map { |p| product_json(p) }
        end

        def show
          render json: product_json(Product.includes(:category).find(params[:id]))
        end

        def create
          product = Product.create_with_stock(product_params(:quantity))
          product.persisted? ? render(json: product_json(product), status: :created) : render_invalid(product)
        end

        # Quantity is not editable here: use stock movements.
        def update
          product = Product.find(params[:id])
          product.update(product_params) ? render(json: product_json(product)) : render_invalid(product)
        end

        def destroy
          product = Product.find(params[:id])
          if product.order_items.exists? || product.stock_movements.where.not(movement_type: :receipt).exists?
            product.update!(active: false) # keep history intact; just retire it
            render json: product_json(product)
          else
            product.stock_movements.delete_all
            product.destroy!
            head :no_content
          end
        end

        private

        def product_params(*extra)
          params.expect(product: [ :category_id, :sku, :name, :description, :price_cents, :active, *extra ])
        end
      end
    end
  end
end

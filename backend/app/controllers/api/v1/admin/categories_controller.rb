module Api
  module V1
    module Admin
      class CategoriesController < BaseController
        before_action :set_category, only: %i[update destroy]

        def index
          render json: Category.order(:name).as_json(only: %i[id name])
        end

        def create
          category = Category.new(category_params)
          category.save ? render(json: category.as_json(only: %i[id name]), status: :created) : render_invalid(category)
        end

        def update
          @category.update(category_params) ? render(json: @category.as_json(only: %i[id name])) : render_invalid(@category)
        end

        def destroy
          @category.destroy ? head(:no_content) : render_invalid(@category)
        end

        private

        def set_category = @category = Category.find(params[:id])
        def category_params = params.expect(category: [ :name ])
      end
    end
  end
end

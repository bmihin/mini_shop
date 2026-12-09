module Api
  module V1
    class CategoriesController < ApplicationController
      allow_unauthenticated_access

      def index
        render json: Category.order(:name).as_json(only: %i[id name])
      end
    end
  end
end

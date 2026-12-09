Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  get "metrics" => "metrics#show"

  scope :health, controller: :health do
    get :live
    get :ready
  end

  namespace :api do
    namespace :v1 do
      resources :users, only: :create
      resource :session, only: %i[show create destroy]
      resources :categories, only: :index
      resources :products, only: %i[index show]
      resource :cart, only: :show do
        resources :items, controller: :cart_items, only: %i[create update destroy]
      end
      resources :orders, only: %i[index show create]

      namespace :admin do
        resource :dashboard, only: :show, controller: :dashboard
        resources :categories, only: %i[index create update destroy]
        resources :products, only: %i[index show create update destroy]
        resources :stock_movements, only: %i[index create]
        resources :orders, only: %i[index show update]
      end
    end
  end
end

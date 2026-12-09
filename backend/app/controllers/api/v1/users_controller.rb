module Api
  module V1
    class UsersController < ApplicationController
      allow_unauthenticated_access only: :create
      rate_limit to: 10, within: 3.minutes, only: :create, with: :render_rate_limited

      # Public registration always creates a customer; role is never read from params.
      def create
        user = User.new(params.expect(user: [ :email_address, :password ]))
        if user.save
          render json: session_json(user.sessions.create!(ip_address: request.remote_ip, user_agent: request.user_agent)), status: :created
        else
          render_invalid user
        end
      end
    end
  end
end

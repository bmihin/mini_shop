module Api
  module V1
    class SessionsController < ApplicationController
      allow_unauthenticated_access only: :create
      rate_limit to: 10, within: 3.minutes, only: :create, with: :render_rate_limited, name: "ip"
      rate_limit to: 5, within: 3.minutes, only: :create, with: :render_rate_limited, name: "account",
                 by: -> { params.dig(:session, :email_address).to_s.strip.downcase.first(254).presence || request.remote_ip }

      def show
        render json: { user: user_json(Current.user) }
      end

      def create
        credentials = params.fetch(:session, {}).permit(:email_address, :password)
        user = User.authenticate_by(email_address: credentials[:email_address].to_s, password: credentials[:password].to_s)
        if user
          render json: session_json(user.sessions.create!(ip_address: request.remote_ip, user_agent: request.user_agent))
        else
          render_error :unauthorized, "Invalid email address or password"
        end
      end

      def destroy
        Current.session.destroy
        head :no_content
      end
    end
  end
end

# Bearer-token authentication backed by database sessions (see Session#token).
# Secure by default: every action requires a session unless it calls `allow_unauthenticated_access`.
module Authentication
  extend ActiveSupport::Concern

  included do
    include ActionController::HttpAuthentication::Token::ControllerMethods
    before_action :require_authentication
  end

  class_methods do
    def allow_unauthenticated_access(**options)
      skip_before_action :require_authentication, **options
      before_action :resume_session, **options
    end
  end

  private

  def require_authentication
    resume_session || render_error(:unauthorized, "Authentication required")
  end

  def resume_session
    Current.session ||= authenticate_with_http_token { |token, _| Session.find_by_token(token) }
  end
end

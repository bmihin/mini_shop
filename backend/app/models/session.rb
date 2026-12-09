class Session < ApplicationRecord
  LIFETIME = 14.days

  belongs_to :user

  # The bearer token is a Rails signed ID that expires; logging out destroys the row,
  # which revokes the token immediately.
  def token
    signed_id(purpose: :session, expires_in: LIFETIME)
  end

  def self.find_by_token(token)
    find_signed(token, purpose: :session) if token.present?
  end
end

@security @owasp-A07
Feature: Admin authentication

  Scenario: Valid credentials open a session
    When I log in with the administrator's credentials
    Then a session token is issued
    And the token is accepted by the token check

  Scenario Outline: Wrong credentials are refused without a token
    When I log in as "<username>" with password "<password>"
    Then the login is refused
    And no session token is issued

    Examples:
      | username      | password         |
      | admin         | wrong-password   |
      | unknown-user  | password         |
      | admin         | PASSWORD         |

  @owasp-A05 @known-issue @severity-medium
  Scenario: The session cookie is protected
    When I log in with the administrator's credentials
    Then the session cookie has the "HttpOnly" flag
    And the session cookie has the "Secure" flag
    And the session cookie has a "SameSite" policy

@security @owasp-A01
Feature: Access control on admin data
  Only a logged-in hotel administrator can change hotel data
  or read guests' personal information.

  Scenario Outline: Admin action without a session is refused
    Given I am not logged in
    When I send "<method>" to "<path>"
    Then the request is refused as unauthorised

    Examples:
      | method | path                 |
      | POST   | /api/room            |
      | DELETE | /api/message/1       |
      | GET    | /api/booking?roomid=1 |

  Scenario: Admin action with a forged token is refused
    Given I use the session token "forged-token-123"
    When I send "POST" to "/api/room"
    Then the request is refused as unauthorised

  Scenario: An administrator can read a guest's message
    Given a guest has sent a message to the hotel
    And I am logged in as the administrator
    When I read that message
    Then I see the guest's email and phone

  @known-issue @severity-high
  Scenario: A guest's personal data is not readable without a session
    Given a guest has sent a message to the hotel
    And I am not logged in
    When I read that message
    Then the request is refused as unauthorised
    And the response does not contain the guest's email or phone

@security @owasp-A03
Feature: Injection
  Input from guests is treated as data, never as code or as a query.

  Scenario Outline: SQL injection in the admin login is refused
    When I log in as "<username>" with password "<password>"
    Then the login is refused
    And no session token is issued

    Examples:
      | username                 | password          |
      | admin' OR '1'='1         | x' OR '1'='1      |
      | admin'--                 | anything          |

  Scenario Outline: Malicious text in a guest message is stored as plain data
    Given a guest message with valid details
    And the <field> is "<payload>"
    When the guest sends the message
    Then the message is accepted
    And the hotel reads back exactly "<payload>" in the <field>
    And the message list still works

    Examples:
      | field       | payload                                                  |
      | subject     | <script>alert('xss')</script>                            |
      | description | Robert'); DROP TABLE messages;-- automated payload test  |
      | subject     | <img src=x onerror=alert(1)>                             |

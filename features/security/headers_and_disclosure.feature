@security
Feature: Security headers and information disclosure
  Responses should not help an attacker: protective headers are set,
  and errors do not reveal how the system is built.

  @owasp-A05 @known-issue @severity-medium
  Scenario Outline: The home page sends the "<header>" security header
    When I open the home page
    Then the response has the "<header>" header

    Examples:
      | header                     |
      | Strict-Transport-Security  |
      | X-Content-Type-Options     |
      | Content-Security-Policy    |

  @owasp-A05 @known-issue @severity-low
  Scenario: The home page does not reveal its framework
    When I open the home page
    Then the response does not have the "X-Powered-By" header

  @owasp-A05 @known-issue @severity-low
  Scenario: A validation error does not reveal internal code
    Given an empty guest message
    When the guest sends the message
    Then the error response does not mention internal class names

@functional
Feature: Guest contacts the hotel
  As a guest planning a stay
  I want to send a question to the B&B
  So that I can get an answer before I book

  Rule: A complete message is accepted

    Scenario: Guest sends a valid message
      Given a guest message with valid details
      When the guest sends the message
      Then the message is accepted
      And the hotel can read it in the admin inbox

  Rule: Each field is validated and every error is reported at once

    Scenario Outline: Message with an invalid <field> is refused
      Given a guest message with valid details
      And the <field> is "<value>"
      When the guest sends the message
      Then the message is refused with the error "<error>"

      Examples: Boundary values
        | field       | value                | error                                          |
        | name        |                      | Name may not be blank                          |
        | email       | not-an-email         | must be a well-formed email address            |
        | phone       | 0123456789           | Phone must be between 11 and 21 characters.    |
        | subject     | Room                 | Subject must be between 5 and 100 characters.  |
        | description | Only nineteen chars  | Message must be between 20 and 2000 characters.|

    Scenario: An empty message is refused with an error for every field
      Given an empty guest message
      When the guest sends the message
      Then every field is reported in the errors

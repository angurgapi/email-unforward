import { sanitizeTextContent, sanitizeHtmlContent } from "../src/index";

describe("sanitizeTextContent", () => {
  it("removes quoted replies and markers", () => {
    const input = `Hello Alice!\nI don't want to talk to AI\n-----Original Message-----\n> Quoted text\nAnother line`;
    const expected = "Hello Alice!\nI don't want to talk to AI";
    expect(sanitizeTextContent(input)).toBe(expected);
  });

  it("cuts at time+colon+quote pattern", () => {
    const input = `Tue, 1 Apr. 2025 at 14:58, Bob <email@example.com>:\n> These invoices are awaiting payment:\nAnother line\n\n- 1000.00 EUR Glovo\n- 200.00 EUR Wolt`;
    const expected = "";
    expect(sanitizeTextContent(input)).toBe(expected);
  });

  it("cuts at two-line quote marker with hh:mm+colon+quote pattern, returns all lines of original message", () => {
    const input = `I would very much like to stay on the same billing plan.\n\nHave a nice day!\n\n=вт, 19 авг. 2025 г. в 20:56, Sofia Zarowska <sophiekovalsky@gmail.com>:\n\n> What is your offer?\n>\n> On Tue, 19 Aug 2025 at 20:54, Марта Нор <theroofmoss@gmail.com> wrote:\n>\n>> Can I get a discount? I've been a loyal customer since 2020.\n>>\n>> вт, 19 авг. 2025 г. в 20:54, Sofia Zarowska <sophiekovalsky@gmail.com>:\n>>\n>>>\n>>> Dear User,\n>>>\n>>> We inform you that effective January 1, the subscription fee changes\n>>> from USD 4.5 to USD 5.5.\n>>>\n>>> Thank you for being with us.\n>>>\n>>> Best regards,\n>>> Customer Support Team\n>>> --\n>>> *Have a nice day*\n>>>\n>\n>\n> --\n> *Have a nice day*
    `;
    const expected = "I would very much like to stay on the same billing plan.\n\nHave a nice day!";
    expect(sanitizeTextContent(input)).toBe(expected);
  });

  it("returns all if no markers", () => {
    const input = "Just a normal message.";
    expect(sanitizeTextContent(input)).toBe("Just a normal message.");
  });
});

describe("sanitizeHtmlContent", () => {
  it("removes <script> and <style> blocks", () => {
    const input = "<div>Hello</div><script>alert(1)</script><style>body{}</style>";
    expect(sanitizeHtmlContent(input)).toBe("Hello");
  });

  it("cuts at gmail_quote", () => {
    const input = '<div>Reply</div><div class="gmail_quote">Quoted</div>';
    expect(sanitizeHtmlContent(input)).toBe("Reply");
  });

  it("cuts at mailto link", () => {
    const input = '<div>Check whatsapp</div><a href="mailto:test@example.com">test</a>';
    expect(sanitizeHtmlContent(input)).toBe("Check whatsapp");
  });

  it("returns plain text if no html", () => {
    const input = "Just plain text";
    expect(sanitizeHtmlContent(input)).toBe("Just plain text");
  });

  it("returns plain text if no quote markers found", () => {
    const input = "<html><body><div>Just an <span>email</span> with no selectors</div></body></html>";
    expect(sanitizeHtmlContent(input)).toBe("Just an email with no selectors");
  });

  it("cuts at div id=yahoo_quoted", () => {
    const input = `<html><body><div>I have paid your invoice</div><div id="yahoo_quoted">Quoted...</div></body></html>`;
    expect(sanitizeHtmlContent(input)).toBe("I have paid your invoice");
  });
});
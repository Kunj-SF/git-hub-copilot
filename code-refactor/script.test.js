const regex = /^(?=.*[A-Z])(?=.*[!@#$&*])(?=.*[0-9]).{8,}$/;

test("valid username with at least 1 capital letter, 1 special character, 1 number, and at least 8 characters long", () => {
  expect(regex.test("Password1!")).toBe(true);
});

test("invalid username without a capital letter", () => {
  expect(regex.test("password1!")).toBe(false);
});

test("invalid username without a special character", () => {
  expect(regex.test("Password1")).toBe(false);
});

test("invalid username without a number", () => {
  expect(regex.test("Password!")).toBe(false);
});

test("invalid username with less than 8 characters", () => {
  expect(regex.test("Pass1!")).toBe(false);
});
test("send-email button sends email with chart image when email is provided", async () => {
  document.body.innerHTML = `
    <input id="email-address" value="test@example.com" />
    <canvas id="myChart"></canvas>
    <button id="send-email"></button>
  `;

  const mockFetch = jest.fn(() =>
    Promise.resolve({
      text: () => Promise.resolve("Email sent successfully"),
    })
  );
  global.fetch = mockFetch;

  const emailButton = document.querySelector("#send-email");
  const canvas = document.querySelector("#myChart");
  canvas.toDataURL = jest.fn(() => "data:image/png;base64,testimage");

  require("../js/script");

  emailButton.click();

  expect(mockFetch).toHaveBeenCalledWith("http://localhost:3000/send-email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: "test@example.com",
      image: "data:image/png;base64,testimage",
    }),
  });

  await new Promise((resolve) => setTimeout(resolve, 0)); // Wait for promises to resolve
  expect(global.alert).toHaveBeenCalledWith("Email sent successfully");
});

test("send-email button does nothing when email is not provided", () => {
  document.body.innerHTML = `
    <input id="email-address" value="" />
    <canvas id="myChart"></canvas>
    <button id="send-email"></button>
  `;

  const mockFetch = jest.fn();
  global.fetch = mockFetch;

  const emailButton = document.querySelector("#send-email");
  require("../js/script");

  emailButton.click();

  expect(mockFetch).not.toHaveBeenCalled();
});
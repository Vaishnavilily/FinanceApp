fetch("http://localhost:3000/api/auth/register", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ name: "Test", email: "test@test.com", password: "password", role: "individual" })
}).then(res => res.json()).then(console.log).catch(console.error);

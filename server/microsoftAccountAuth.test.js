import assert from "node:assert/strict";
import test from "node:test";
import {
  verifyMicrosoftAccountAccessToken
} from "./microsoftAccountAuth.js";

test("allows only the configured Microsoft account email", async () => {
  const fetchImpl = async () => ({
    ok: true,
    json: async () => ({
      mail: "harshbanna4547@gmail.com",
      displayName: "Harsh"
    })
  });
  const account = await verifyMicrosoftAccountAccessToken({
    accessToken: "access-token",
    allowedEmail: "harshbanna4547@gmail.com",
    fetchImpl
  });
  assert.deepEqual(account, {
    email: "harshbanna4547@gmail.com",
    name: "Harsh"
  });
});

test("rejects a different Microsoft account", async () => {
  const fetchImpl = async () => ({
    ok: true,
    json: async () => ({
      userPrincipalName: "someone@example.com",
      displayName: "Other"
    })
  });
  await assert.rejects(
    verifyMicrosoftAccountAccessToken({
      accessToken: "access-token",
      allowedEmail: "harshbanna4547@gmail.com",
      fetchImpl
    }),
    (error) => error.status === 403
  );
});

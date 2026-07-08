// Talks to Cognito's public API directly (no Hosted UI, no SDK).
// Cognito's identity-provider endpoint accepts these calls straight from
// the browser as long as the App Client has no client secret and
// ALLOW_USER_PASSWORD_AUTH is enabled.
//
// Email is used as the username - there is no separate username field.
// This requires the User Pool's "Username attributes" to be set to
// "email" (see README), so Cognito treats the email itself as the
// unique sign-in identifier.

const COGNITO_ENDPOINT = `https://cognito-idp.${CONFIG.REGION}.amazonaws.com/`;

async function cognitoRequest(target, body) {
  const res = await fetch(COGNITO_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-amz-json-1.1",
      "X-Amz-Target": `AWSCognitoIdentityProviderService.${target}`
    },
    body: JSON.stringify(body)
  });

  const data = await res.json();
  if (!res.ok) {
    // Cognito error bodies look like { "__type": "NotAuthorizedException", "message": "..." }
    throw new Error(data.message || data.__type || "Cognito request failed");
  }
  return data;
}

const Auth = {
  // Step 1 of registration: create the (unconfirmed) user, email = username
  async signUp(email, password) {
    return cognitoRequest("SignUp", {
      ClientId: CONFIG.CLIENT_ID,
      Username: email,
      Password: password,
      UserAttributes: [{ Name: "email", Value: email }]
    });
  },

  // Step 2 of registration: confirm with the code emailed by Cognito
  async confirmSignUp(email, code) {
    return cognitoRequest("ConfirmSignUp", {
      ClientId: CONFIG.CLIENT_ID,
      Username: email,
      ConfirmationCode: code
    });
  },

  // Logs in and stores the tokens Cognito returns
  async login(email, password) {
    const data = await cognitoRequest("InitiateAuth", {
      AuthFlow: "USER_PASSWORD_AUTH",
      ClientId: CONFIG.CLIENT_ID,
      AuthParameters: { USERNAME: email, PASSWORD: password }
    });

    const result = data.AuthenticationResult;
    localStorage.setItem("idToken", result.IdToken);
    localStorage.setItem("accessToken", result.AccessToken);
    localStorage.setItem("refreshToken", result.RefreshToken);
    return result;
  },

  logout() {
    localStorage.removeItem("idToken");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    window.location.href = "login.html";
  },

  getIdToken() {
    return localStorage.getItem("idToken");
  },

  isLoggedIn() {
    return !!this.getIdToken();
  },

  // Call at the top of any protected page (vote.html, results.html)
  requireLogin() {
    if (!this.isLoggedIn()) {
      window.location.href = "login.html";
    }
  }
};

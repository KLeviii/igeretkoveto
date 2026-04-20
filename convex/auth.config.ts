export default {
  providers: [
    {
      // Replace with your actual Clerk Frontend API domain from the Clerk dashboard
      // Format: https://<your-clerk-frontend-api>
      domain: process.env.CLERK_JWT_ISSUER_DOMAIN ?? "",
      applicationID: "convex",
    },
  ],
};

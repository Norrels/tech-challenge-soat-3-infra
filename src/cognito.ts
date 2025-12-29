import * as aws from "@pulumi/aws";

export const userPool = new aws.cognito.UserPool("app-user-pool", {
  name: "app-user-pool",
  passwordPolicy: {
    minimumLength: 8,
    requireLowercase: true,
    requireNumbers: true,
    requireSymbols: true,
    requireUppercase: true,
  },
  autoVerifiedAttributes: ["email"],
  usernameAttributes: ["email"],
  adminCreateUserConfig: {
    allowAdminCreateUserOnly: false,
  },
  emailConfiguration: {
    emailSendingAccount: "COGNITO_DEFAULT",
  },
  schemas: [
    {
      attributeDataType: "String",
      name: "cpf",
      required: false,
      mutable: false,
      stringAttributeConstraints: {
        minLength: "11",
        maxLength: "11",
      },
    },
  ],
});

export const userPoolClient = new aws.cognito.UserPoolClient(
  "app-user-pool-client",
  {
    name: "app-user-pool-client",
    userPoolId: userPool.id,
    generateSecret: false, // Para usar no Postman/API diretamente
    explicitAuthFlows: [
      "ALLOW_USER_PASSWORD_AUTH",
      "ALLOW_REFRESH_TOKEN_AUTH",
      "ALLOW_USER_SRP_AUTH",
    ],
  }
);

export const adminGroup = new aws.cognito.UserGroup("admin-group", {
  userPoolId: userPool.id,
  name: "Admin",
  description: "Administradores do sistema",
  precedence: 1,
});

export const userGroup = new aws.cognito.UserGroup("user-group", {
  userPoolId: userPool.id,
  name: "User",
  description: "Usuários comuns",
  precedence: 2,
});

export const outputs = {
  userPoolId: userPool.id,
  userPoolArn: userPool.arn,
  userPoolClientId: userPoolClient.id,
};

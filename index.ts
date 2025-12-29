import * as pulumi from "@pulumi/pulumi";
import { appService } from "./src/service/app";
import { appLoadBalancer } from "./src/load-balance";
import { userPool, userPoolClient } from "./src/cognito";

export const coreId = appService.service.id;
export const coreUrl = pulumi.interpolate`http://${appLoadBalancer.loadBalancer.dnsName}`;

export const cognitoUserPoolId = userPool.id;
export const cognitoClientId = userPoolClient.id;
export const cognitoRegion = "us-east-1";

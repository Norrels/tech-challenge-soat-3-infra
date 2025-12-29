import * as awsx from "@pulumi/awsx";
import * as aws from "@pulumi/aws";

export const cluster = new awsx.classic.ecs.Cluster("app-cluster");

export const internalCommunicationRule = new aws.ec2.SecurityGroupRule(
  "allow-internal-http",
  {
    type: "ingress",
    fromPort: 8080,
    toPort: 8080,
    protocol: "tcp",
    securityGroupId: cluster.securityGroups[0].id,
    sourceSecurityGroupId: cluster.securityGroups[0].id,
  }
);
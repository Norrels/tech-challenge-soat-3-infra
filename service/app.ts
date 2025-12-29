import * as awsx from "@pulumi/awsx";
import * as pulumi from "@pulumi/pulumi";
import { appLoadBalancer } from "../load-balance";
import { ecsRole } from "../roles/ecr-roles";
import { appDockerImage } from "../images/image";
import { cluster } from "../cluster";

const config = new pulumi.Config();

const appTargetGroup = appLoadBalancer.createTargetGroup("app-target", {
  port: 8080,
  protocol: "HTTP",
  healthCheck: {
    path: "/health",
    protocol: "HTTP",
    port: "8080",
    interval: 30,
    timeout: 5,
    healthyThreshold: 2,
    unhealthyThreshold: 5,
    matcher: "200,404",
  },
});

export const appHttpListener = appLoadBalancer.createListener(
  "auth-listener",
  {
    port: 8080,
    protocol: "HTTP",
    targetGroup: appTargetGroup,
  }
);

export const appService = new awsx.classic.ecs.FargateService("fargate-app", {
  cluster,
  desiredCount: 1,
  waitForSteadyState: false,
  taskDefinitionArgs: {
    taskRole: ecsRole,
    executionRole: ecsRole,
    container: {
      image: appDockerImage.ref,
      cpu: 256,
      memory: 512,
      portMappings: [appHttpListener],
      environment: [
        {
          name: "SPRING_DATASOURCE_URL",
          value: config.requireSecret("SPRING_DATASOURCE_URL"),
        }
      ],
    },
  },
});
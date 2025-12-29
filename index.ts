import * as pulumi from "@pulumi/pulumi";
import { appService } from "./src/service/app";
import { appLoadBalancer } from "./src/load-balance";

export const coreId = appService.service.id;
export const coreUrl = pulumi.interpolate`http://${appLoadBalancer.loadBalancer.dnsName}:8080`;

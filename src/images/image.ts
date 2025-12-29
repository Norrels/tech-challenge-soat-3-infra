import * as aws from "@pulumi/aws";

const appECRREpository = aws.ecr.getRepository({
  name: "soat-3",
});

export const appDockerImage = {
  ref: appECRREpository.then((repo) => `${repo.repositoryUrl}:latest`),
};


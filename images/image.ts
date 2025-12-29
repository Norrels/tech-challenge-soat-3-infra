import * as aws from "@pulumi/aws";

const coreECRREpository = aws.ecr.getRepository({
  name: "soat-3",
});

export const coreDockerImagem = {
  ref: coreECRREpository.then((repo) => `${repo.repositoryUrl}:latest`),
};


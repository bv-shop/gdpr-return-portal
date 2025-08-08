import { Construct } from "constructs";
import * as cdk from "aws-cdk-lib";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as nodeJsLambda from "aws-cdk-lib/aws-lambda-nodejs";

export interface AppSyncLambdaResolverProps {
  entry: string;
  environment?: { [key: string]: string };
  appsync?: {
    api: cdk.aws_appsync.GraphqlApi;
    typeName: string;
    fieldName: string;
  };
}

export class AppSyncLambdaResolver extends Construct {
  public readonly function: nodeJsLambda.NodejsFunction;
  public readonly dataSource: cdk.aws_appsync.LambdaDataSource;

  constructor(scope: Construct, id: string, props: AppSyncLambdaResolverProps) {
    super(scope, id);

    this.function = new nodeJsLambda.NodejsFunction(this, id + "Func", {
      runtime: lambda.Runtime.NODEJS_18_X,
      entry: props.entry,
      environment: props.environment || {},
    });

    if (props.appsync) {
      this.dataSource = props.appsync.api.addLambdaDataSource(
        id + "DS",
        this.function
      );

      this.dataSource.createResolver(id + "Resolver", {
        typeName: props.appsync.typeName,
        fieldName: props.appsync.fieldName,
      });
    }
  }
}

import { AppSyncResolverHandler } from 'aws-lambda';
import * as _ from 'lodash';
import Multipassify from 'multipassify';

const multipassify = new Multipassify(process.env.MULTIPASS_KEY || '');
 

export type IGetUserByIdArgs = {
  id: string;
  store: string;
};

export const handler: AppSyncResolverHandler<IGetUserByIdArgs, any> = async (
  event
) => {
  
  //FIXME this is going to accept customerID and storeID and create a multipass token to return
    const customerData = {

    }
    const token = multipassify.encode(customerData);

    return {
      statusCode: 201,
      body: JSON.stringify({token}),
    }
};
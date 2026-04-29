import { Xendit } from 'xendit-node';
import { config } from '../config.js';

const xenditClient = new Xendit({ secretKey: config.xenditSecretKey });
const { PaymentRequest } = xenditClient;

if (config.nodeEnv !== 'production' && !config.xenditSecretKey.startsWith('xnd_development')) {
  console.warn('⚠️  Using production Xendit key in non-production environment!');
}

export type EWalletChannelCode = 'GCASH' | 'MAYA' | 'GRABPAY' | 'SHOPEEPAY';

export interface CreatePaymentResult {
  paymentRequestId: string;
  checkoutUrl: string;
}

export async function createEwalletPaymentRequest(
  orderId: string,
  amountCentavos: number,
  channelCode: EWalletChannelCode,
  baseUrl: string
): Promise<CreatePaymentResult> {
  const amount = amountCentavos / 100;

  const response = await PaymentRequest.createPaymentRequest({
    data: {
      country: 'PH',
      currency: 'PHP',
      referenceId: orderId,
      amount: amount,
      paymentMethod: {
        type: 'EWALLET',
        reusability: 'ONE_TIME_USE',
        ewallet: {
          channelCode: channelCode as any,
          channelProperties: {
            successReturnUrl: `${baseUrl}/checkout/success?order_id=${orderId}`,
            failureReturnUrl: `${baseUrl}/checkout/cancel?order_id=${orderId}`,
            cancelReturnUrl: `${baseUrl}/checkout/cancel?order_id=${orderId}`,
          },
        },
      },
    } as any,
  });

  const redirectAction = response.actions?.find(
    (action: any) => action.url
  );
  const checkoutUrl: string | undefined = redirectAction?.url ?? undefined;

  if (!checkoutUrl) {
    throw new Error('No checkout URL returned from Xendit');
  }

  return {
    paymentRequestId: response.id,
    checkoutUrl,
  };
}

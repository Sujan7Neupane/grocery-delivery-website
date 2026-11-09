type EsewaPaymentDetails = {
  amount: string;
  tax_amount: string;
  total_amount: string;
  transaction_uuid: string;
  product_code: string;
  product_service_charge: string;
  product_delivery_charge: string;
  success_url: string;
  failure_url: string;
  signed_field_names: string;
  signature: string;
};

export const initiateEsewaPayment = async (orderId: string) => {
  const response = await fetch(`/api/user/order/${orderId}/payment`);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Unable to initiate payment.");
  }

  const paymentDetails: EsewaPaymentDetails = data;

  // Create a form for eSewa
  const form = document.createElement("form");
  form.method = "POST";
  form.action = "https://rc-epay.esewa.com.np/api/epay/main/v2/form";

  Object.entries(paymentDetails).forEach(([key, value]) => {
    const input = document.createElement("input");

    input.type = "hidden";
    input.name = key;
    input.value = value;

    form.appendChild(input);
  });

  document.body.appendChild(form);

  // Redirect customer to eSewa
  form.submit();
};

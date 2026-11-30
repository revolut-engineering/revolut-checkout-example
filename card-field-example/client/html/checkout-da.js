import RevolutCheckout from "https://unpkg.com/@revolut/checkout/esm";
import { addNotification, addModalNotification } from "./utils.js";

document.addEventListener("DOMContentLoaded", async () => {
  const { revolutPublicKey } = await fetch("/config").then((r) => r.json());
  if (!revolutPublicKey) {
    addNotification(
      "Der er ikke angivet en offentlig nøgle i .env-filen. Kontrollér indstillingerne, og prøv igen.",
    );
    alert("Angiv din offentlige Revolut-nøgle i .env-filen.");
    return;
  }
  const urlParams = new URLSearchParams(window.location.search);
  const order = urlParams.get("order");

  // Initialise the widget
  const { createCardField } = await RevolutCheckout(order, "sandbox");

  // Configure cardField
  // https://developer.revolut.com/docs/guides/accept-payments/payment-methods/card-payments/web/card-field#42-javascript-integration
  const cardField = createCardField({
    target: document.getElementById("card-field"),
    // Danish applies to this example only; the hosted card field does not support it.
    locale: "en",
    onSuccess() {
      addModalNotification("Betaling gennemført", "Din ordre er nu gennemført.");
    },
    onError(error) {
      // Handle payment errors accordingly
      addModalNotification("Betaling mislykkedes", "Der opstod en fejl. Prøv igen.");
    },
    onValidation(errors) {
      // Concatenate the error messages into a single string
      const concatenatedErrors = errors
        ?.map(() => "Kontrollér dine kortoplysninger i det sikre kortfelt.")
        .slice(0, 1)
        .join("");

      if (concatenatedErrors?.length) {
        addNotification(concatenatedErrors);
      }
    },
  });

  const form = document.getElementById("checkoutForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const formData = new FormData(form);

    // More fields are available for submission, please check:
    // https://developer.revolut.com/docs/guides/accept-payments/payment-methods/card-payments/web/card-field#example-with-additional-parameters
    cardField.submit({
      name: formData.get("name"),
      email: formData.get("email"),
    });
  });
});

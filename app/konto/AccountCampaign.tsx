import Image from "next/image";

export function AccountCampaign({
  variant = "registration",
}: {
  variant?: "sign-in" | "registration";
}) {
  const isSignIn = variant === "sign-in";
  const image = isSignIn
    ? { src: "/products/version-2/lonnsmall_v2.png", height: 323 }
    : { src: "/illustrations/login-lonnsmall.svg", height: 319 };

  return (
    <div className="konto-campaign">
      <span className="konto-campaign-brand" aria-hidden="true">
        KNAS &amp; KRISP
      </span>
      <p>
        Djärva
        <br />
        tuggor.
        <br />
        <span className={isSignIn ? "konto-campaign-shadow" : undefined}>
          Dina
        </span>
        <br />
        regler.
      </p>
      <Image src={image.src} alt="" width={232} height={image.height} />
    </div>
  );
}

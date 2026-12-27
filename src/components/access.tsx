import Image from "next/image";
import { Icon } from "./icon";
import { Sunrise } from "./coast";

export function Access({ children, staff }: { children: React.ReactNode; staff?: boolean }) {
  return (
    <div className="wrap access">
      <section>
        <div className="access-content">
          <div className="kicker">{staff ? <Icon name="stethoscope" size={24} /> : <Sunrise />}{staff ? "אזור הצוות המטפל" : "האזור האישי"}</div>
          {children}
        </div>
        <div className="access-art">
          <Image src="/bay.webp" fill alt="" sizes="(max-width: 700px) 100vw, 480px" />
        </div>
      </section>
    </div>
  );
}

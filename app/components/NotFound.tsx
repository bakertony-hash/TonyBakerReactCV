import { Link } from "react-router";
import { profileList } from "../content/cv";
import { ArrowIcon } from "./parts";

export function NotFound({
  title = "Page not found.",
  text = "That address does not exist. Start from one of the profiles.",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <section className="hero hero--plain">
      <div className="wrap">
        <div>
          <p className="eyebrow">Tony Baker</p>
          <h1>{title}</h1>
          <p className="sub">{text}</p>
          <div className="actions">
            <Link className="btn btn--lime" to="/">
              Home <ArrowIcon />
            </Link>
            {profileList.map((profile) => (
              <Link key={profile.id} className="btn btn--onforest" to={profile.path}>
                {profile.name} profile <ArrowIcon />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

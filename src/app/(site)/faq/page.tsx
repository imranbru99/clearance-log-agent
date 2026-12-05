import { ARRIVED_LINE, WAIT_LINE } from "@/lib/copy";

export const metadata = { title: "FAQ" };

const FAQ = [
  {
    q: "What does Return Day store?",
    a: "An activity name, the clinic that wrote the date, the clearance date, a short context note, the whole-day count, and the sentence CLEAR_DAY filed.",
  },
  {
    q: "What is a whole day?",
    a: "The count of local midnights between today and the clinic date. Hours on the clock do not change the count until midnight.",
  },
  {
    q: "Which sentence is filed before the date?",
    a: WAIT_LINE,
  },
  {
    q: "Which sentence is filed on the date?",
    a: ARRIVED_LINE,
  },
  {
    q: "What does dayEnabled do?",
    a: "When the flag is off, CLEAR_DAY keeps the date and does not file either sentence. The mark phase becomes held.",
  },
  {
    q: "Can staff delete a user?",
    a: "No. The delete action checks the role on the server and refuses staff. Staff also cannot change role permissions.",
  },
  {
    q: "Does the site send email?",
    a: "No. Notices stay inside the install. There is no mail relay, no Redis queue, and no payment step.",
  },
  {
    q: "Who decides that an activity can start?",
    a: "The clinician. The arrival sentence says to confirm with the clinician before you start.",
  },
];

export default function FaqPage() {
  return (
    <div className="page">
      <div className="wrap stack">
        <header>
          <p className="kicker">FAQ</p>
          <h1>Questions the desk hears.</h1>
        </header>
        {FAQ.map((item) => (
          <article className="panel" key={item.q}>
            <h2>{item.q}</h2>
            <p>{item.a}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

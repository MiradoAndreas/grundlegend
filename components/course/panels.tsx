import { Check } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardAction,
} from "@/components/ui/card";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Status } from "./outline";

const queues = [
  ["Q0", "Haute", "2 ms"],
  ["Q1", "Moyenne", "4 ms"],
  ["Q2", "Basse", "Jusqu’à la fin"],
];

export function Guide() {
  return (
    <div className="guide flex flex-col gap-5">
      <Card className="explanation">
        <CardHeader>
          <p className="eyebrow">Étape 1 sur 7</p>
          <CardTitle>Quelle tâche passe en premier ?</CardTitle>
        </CardHeader>
        <CardContent>
          <p>
            Le processeur choisit la première tâche de la file non vide la plus
            prioritaire. Ici, P3 passe avant P2 et P1.
          </p>
          <Table aria-label="Priorités des files">
            <TableHeader>
              <TableRow>
                <TableHead>File</TableHead>
                <TableHead>Priorité</TableHead>
                <TableHead>Durée du tour</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {queues.map(([id, priority, time]) => (
                <TableRow key={id}>
                  <TableCell>{id}</TableCell>
                  <TableCell>{priority}</TableCell>
                  <TableCell>{time}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <p className="mt-3.5 text-sm text-muted-foreground">
            FCFS = premier arrivé, premier servi.
          </p>
        </CardContent>
      </Card>
      <Card className="objectives">
        <CardHeader>
          <CardTitle>Objectifs de la leçon</CardTitle>
          <CardAction>1 / 3</CardAction>
        </CardHeader>
        <CardContent>
          <ul>
            {[
              "Repérer la file prioritaire",
              "Suivre une tâche entre les files",
              "Expliquer le regain de priorité",
            ].map((item, i) => (
              <li key={item}>
                <Status
                  state={i === 0 ? "done" : i === 1 ? "current" : "pending"}
                />
                {item}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

export function Quiz({ corrected }: { corrected: boolean }) {
  return (
    <Card className="quiz" data-corrected={corrected}>
      <CardHeader>
        <p className="eyebrow">Exercice / Étape 7 sur 7</p>
        <CardTitle>Où va la tâche P3 ?</CardTitle>
      </CardHeader>
      <CardContent>
        <p>
          P3 utilise ses 2 ms dans la file Q0 et doit encore travailler. Dans
          quelle file sera-t-elle placée au prochain tour ?
        </p>
        <FieldGroup>
          <RadioGroup value="Q1" readOnly aria-label="File de destination">
            {queues.map(([id, priority]) => (
              <Field
                orientation="horizontal"
                key={id}
                data-selected={id === "Q1"}
              >
                {corrected && id === "Q1" ? <Status state="done" /> : null}
                <RadioGroupItem id={id} value={id} />
                <FieldLabel htmlFor={id}>
                  {id} · Priorité {priority.toLowerCase()}
                </FieldLabel>
              </Field>
            ))}
          </RadioGroup>
        </FieldGroup>
        {corrected ? (
          <Alert role="note">
            <AlertTitle>
              <Check size={20} />
              Bonne réponse !
            </AlertTitle>
            <AlertDescription>
              P3 a épuisé son tour. Elle descend en Q1, où elle disposera de 4
              ms.
            </AlertDescription>
          </Alert>
        ) : (
          <p className="mt-9 text-sm text-muted-foreground">
            Une seule réponse possible.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

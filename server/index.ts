import { app } from "./app";
import { initializePersistence } from "./db/mongo";

const PORT = Number(process.env.PORT ?? 3000);

await initializePersistence();

app.listen(PORT, () => console.log(`booking server listening on :${PORT}`));

import { useEffect, useState, useRef } from "react";
import { WebContainer } from "@webcontainer/api";
import Editor from "@monaco-editor/react";

export default function Playground() {
  const [output, setOutput] = useState("");
  const [webcontainer, setWebcontainer] = useState(null);
  const codeRef = useRef(`console.log("Hello from WebContainer!");`);

  useEffect(() => {
    (async () => {
      const wc = await WebContainer.boot();
      setWebcontainer(wc);
    })();
  }, []);

  async function runCode() {
    if (!webcontainer) return;
    await webcontainer.fs.writeFile("index.js", codeRef.current);
    const process = await webcontainer.spawn("node", ["index.js"]);
    const reader = process.output.getReader();

    let text = "";
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      text += new TextDecoder().decode(value);
      setOutput(text);
    }
  }

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <div style={{ flex: 1 }}>
        <Editor
          height="100%"
          defaultLanguage="javascript"
          defaultValue={codeRef.current}
          onChange={(val) => (codeRef.current = val)}
        />
        <button onClick={runCode} style={{ width: "100%", padding: "10px" }}>
          ▶️ Run
        </button>
      </div>
      <pre
        style={{
          flex: 1,
          background: "#111",
          color: "#0f0",
          padding: "20px",
          margin: 0,
        }}
      >
        {output}
      </pre>
    </div>
  );
}

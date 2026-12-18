// Tests must supply their own fetch mocks. No request may reach a real service.
let unexpectedRequests = 0;
globalThis.fetch = async () => {
  unexpectedRequests++;
  throw new Error('Teste isolado: requisição de rede sem simulação bloqueada.');
};
process.on('exit', () => {
  if (unexpectedRequests) {
    console.error('Requisições sem simulação bloqueadas:', unexpectedRequests);
    process.exitCode = 1;
  }
});

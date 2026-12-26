FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /source
COPY global.json Daymark.slnx Directory.Build.props ./
COPY src/Daymark.Shared/*.csproj src/Daymark.Shared/
COPY src/Daymark.Web/*.csproj src/Daymark.Web/
COPY src/Daymark.Mcp/*.csproj src/Daymark.Mcp/
COPY demo/*.csproj demo/
COPY tests/*.csproj tests/
RUN dotnet restore
COPY src/ src/
COPY demo/ demo/

FROM build AS tests
COPY tests/ tests/
ENTRYPOINT ["dotnet", "test", "tests", "--no-restore"]

FROM build AS publish-web
RUN dotnet publish src/Daymark.Web --no-restore -c Release -o /out -p:UseAppHost=false

FROM build AS publish-mcp
RUN dotnet publish src/Daymark.Mcp --no-restore -c Release -o /out -p:UseAppHost=false \
 && dotnet publish demo --no-restore -c Release -o /out/demo -p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0.16-alpine3.24 AS runtime
WORKDIR /app
ENV URLS=http://0.0.0.0:3000
USER $APP_UID

FROM runtime AS mcp
COPY --from=publish-mcp /out/ ./
ENTRYPOINT ["dotnet", "Daymark.Mcp.dll"]

FROM runtime AS web
COPY --from=publish-web /out/ ./
ENTRYPOINT ["dotnet", "Daymark.Web.dll"]

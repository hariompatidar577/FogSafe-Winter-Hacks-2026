FROM amazoncorretto:21
WORKDIR /app
COPY src ./src
RUN javac --release 17 -d out src/main/java/fogsafe/*.java src/test/java/fogsafe/*.java && java -cp out fogsafe.RiskTest
ENV FOGSAFE_HOST=0.0.0.0
EXPOSE 8080
CMD ["java","-cp","out","fogsafe.App"]

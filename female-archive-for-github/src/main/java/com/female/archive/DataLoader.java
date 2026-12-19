package com.female.archive;

import com.female.archive.entity.CurrentEvent;
import com.female.archive.entity.Health;
import com.female.archive.entity.Person;
import com.female.archive.repository.CurrentEventRepository;
import com.female.archive.repository.HealthRepository;
import com.female.archive.repository.PersonRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.io.InputStream;
import java.util.List;

@Component
public class DataLoader implements CommandLineRunner {

    private final PersonRepository personRepository;
    private final HealthRepository healthRepository;
    private final CurrentEventRepository eventRepository;
    private final ObjectMapper objectMapper;

    public DataLoader(PersonRepository personRepository,
                      HealthRepository healthRepository,
                      CurrentEventRepository eventRepository) {
        this.personRepository = personRepository;
        this.healthRepository = healthRepository;
        this.eventRepository = eventRepository;
        this.objectMapper = new ObjectMapper();
    }

    @Override
    public void run(String... args) throws Exception {

        // ========== 1. 导入人物数据 ==========
        if (personRepository.count() > 0) {
            System.out.println("✅ 人物数据已存在，跳过导入");
        } else {
            InputStream inputStream = getClass().getResourceAsStream("/women.json");
            if (inputStream == null) {
                System.out.println("❌ 找不到 women.json 文件");
            } else {
                List<ObjectNode> rawList = objectMapper.readValue(inputStream, new TypeReference<List<ObjectNode>>() {});

                for (ObjectNode node : rawList) {
                    Person person = new Person();

                    person.setName(node.has("name") ? node.get("name").asText() : null);
                    person.setNameEn(node.has("nameEn") ? node.get("nameEn").asText() : null);
                    person.setEra(node.has("era") ? node.get("era").asText() : null);
                    person.setCountry(node.has("country") ? node.get("country").asText() : null);
                    person.setCountryEn(node.has("countryEn") ? node.get("countryEn").asText() : null);
                    person.setField(node.has("field") ? node.get("field").asText() : null);
                    person.setFieldEn(node.has("fieldEn") ? node.get("fieldEn").asText() : null);
                    person.setSummary(node.has("summary") ? node.get("summary").asText() : null);
                    person.setSummaryEn(node.has("summaryEn") ? node.get("summaryEn").asText() : null);
                    person.setBio(node.has("bio") ? node.get("bio").asText() : null);
                    person.setBioEn(node.has("bioEn") ? node.get("bioEn").asText() : null);
                    person.setImageUrl(node.has("image") ? node.get("image").asText() : null);
                    person.setToday(node.has("today") ? node.get("today").asText() : null);
                    person.setTodayEn(node.has("todayEn") ? node.get("todayEn").asText() : null);
                    person.setRemaining(node.has("remaining") ? node.get("remaining").asText() : null);
                    person.setRemainingEn(node.has("remainingEn") ? node.get("remainingEn").asText() : null);

                    if (node.has("works")) {
                        person.setWorks(objectMapper.writeValueAsString(node.get("works")));
                    }
                    if (node.has("worksEn")) {
                        person.setWorksEn(objectMapper.writeValueAsString(node.get("worksEn")));
                    }
                    if (node.has("representativeWorks")) {
                        person.setRepresentativeWorks(objectMapper.writeValueAsString(node.get("representativeWorks")));
                    }
                    if (node.has("representativeWorksEn")) {
                        person.setRepresentativeWorksEn(objectMapper.writeValueAsString(node.get("representativeWorksEn")));
                    }
                    if (node.has("quotes")) {
                        person.setQuotes(objectMapper.writeValueAsString(node.get("quotes")));
                    }
                    if (node.has("quotesEn")) {
                        person.setQuotesEn(objectMapper.writeValueAsString(node.get("quotesEn")));
                    }
                    if (node.has("moments")) {
                        person.setMoments(objectMapper.writeValueAsString(node.get("moments")));
                    }
                    if (node.has("momentsEn")) {
                        person.setMomentsEn(objectMapper.writeValueAsString(node.get("momentsEn")));
                    }

                    personRepository.save(person);
                }
                System.out.println("✅ 成功导入 " + rawList.size() + " 条人物数据");
            }
        }

        // ========== 2. 导入健康数据 ==========
        if (healthRepository.count() > 0) {
            System.out.println("✅ 健康数据已存在，跳过导入");
        } else {
            InputStream healthInputStream = getClass().getResourceAsStream("/health.json");
            if (healthInputStream == null) {
                System.out.println("⚠️ 未找到 health.json 文件");
            } else {
                List<Health> healthList = objectMapper.readValue(healthInputStream, new TypeReference<List<Health>>() {});
                healthRepository.saveAll(healthList);
                System.out.println("✅ 成功导入 " + healthList.size() + " 条健康数据");
            }
        }

        // ========== 3. 导入时事数据 ==========
        if (eventRepository.count() > 0) {
            System.out.println("✅ 时事数据已存在，跳过导入");
        } else {
            InputStream eventInputStream = getClass().getResourceAsStream("/current.json");
            if (eventInputStream == null) {
                System.out.println("⚠️ 未找到 current.json 文件");
            } else {
                List<CurrentEvent> eventList = objectMapper.readValue(eventInputStream, new TypeReference<List<CurrentEvent>>() {});
                eventRepository.saveAll(eventList);
                System.out.println("✅ 成功导入 " + eventList.size() + " 条时事数据");
            }
        }
    }
}
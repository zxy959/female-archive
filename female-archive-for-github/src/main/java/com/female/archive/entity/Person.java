package com.female.archive.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;

@Entity
@Table(name = "person")
@JsonIgnoreProperties(ignoreUnknown = true)
public class Person {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String nameEn;
    private String era;
    private String country;
    private String countryEn;
    private String field;
    private String fieldEn;
    private String summary;
    private String summaryEn;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(columnDefinition = "TEXT")
    private String bioEn;

    private String imageUrl;

    @Column(columnDefinition = "TEXT")
    private String works;

    @Column(columnDefinition = "TEXT")
    private String worksEn;

    @Column(columnDefinition = "TEXT")
    private String representativeWorks;

    @Column(columnDefinition = "TEXT")
    private String representativeWorksEn;

    @Column(columnDefinition = "TEXT")
    private String quotes;

    @Column(columnDefinition = "TEXT")
    private String quotesEn;

    @Column(columnDefinition = "TEXT")
    private String moments;

    @Column(columnDefinition = "TEXT")
    private String momentsEn;

    @Column(columnDefinition = "TEXT")
    private String today;

    @Column(columnDefinition = "TEXT")
    private String todayEn;

    @Column(columnDefinition = "TEXT")
    private String remaining;

    @Column(columnDefinition = "TEXT")
    private String remainingEn;

    // 地理位置字段（用于地图）
    private Double latitude;
    private Double longitude;
    private String locationName;
    private String locationType;

    // 无参构造方法
    public Person() {}

    // Getter 和 Setter
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getNameEn() { return nameEn; }
    public void setNameEn(String nameEn) { this.nameEn = nameEn; }

    public String getEra() { return era; }
    public void setEra(String era) { this.era = era; }

    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }

    public String getCountryEn() { return countryEn; }
    public void setCountryEn(String countryEn) { this.countryEn = countryEn; }

    public String getField() { return field; }
    public void setField(String field) { this.field = field; }

    public String getFieldEn() { return fieldEn; }
    public void setFieldEn(String fieldEn) { this.fieldEn = fieldEn; }

    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }

    public String getSummaryEn() { return summaryEn; }
    public void setSummaryEn(String summaryEn) { this.summaryEn = summaryEn; }

    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }

    public String getBioEn() { return bioEn; }
    public void setBioEn(String bioEn) { this.bioEn = bioEn; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getWorks() { return works; }
    public void setWorks(String works) { this.works = works; }

    public String getWorksEn() { return worksEn; }
    public void setWorksEn(String worksEn) { this.worksEn = worksEn; }

    public String getRepresentativeWorks() { return representativeWorks; }
    public void setRepresentativeWorks(String representativeWorks) { this.representativeWorks = representativeWorks; }

    public String getRepresentativeWorksEn() { return representativeWorksEn; }
    public void setRepresentativeWorksEn(String representativeWorksEn) { this.representativeWorksEn = representativeWorksEn; }

    public String getQuotes() { return quotes; }
    public void setQuotes(String quotes) { this.quotes = quotes; }

    public String getQuotesEn() { return quotesEn; }
    public void setQuotesEn(String quotesEn) { this.quotesEn = quotesEn; }

    public String getMoments() { return moments; }
    public void setMoments(String moments) { this.moments = moments; }

    public String getMomentsEn() { return momentsEn; }
    public void setMomentsEn(String momentsEn) { this.momentsEn = momentsEn; }

    public String getToday() { return today; }
    public void setToday(String today) { this.today = today; }

    public String getTodayEn() { return todayEn; }
    public void setTodayEn(String todayEn) { this.todayEn = todayEn; }

    public String getRemaining() { return remaining; }
    public void setRemaining(String remaining) { this.remaining = remaining; }

    public String getRemainingEn() { return remainingEn; }
    public void setRemainingEn(String remainingEn) { this.remainingEn = remainingEn; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public String getLocationName() { return locationName; }
    public void setLocationName(String locationName) { this.locationName = locationName; }

    public String getLocationType() { return locationType; }
    public void setLocationType(String locationType) { this.locationType = locationType; }

}